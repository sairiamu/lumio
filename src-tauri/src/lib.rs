use std::{
    fs,
    fs::File,
    io::{Read, Write},
    path::{Component, Path, PathBuf},
};
use zip::{write::SimpleFileOptions, CompressionMethod, ZipArchive, ZipWriter};

const MAX_ENTRIES: usize = 5000;
const MAX_FILE_SIZE: u64 = 50 * 1024 * 1024;
const MAX_TOTAL_SIZE: u64 = 200 * 1024 * 1024;

fn is_excluded(path: &Path) -> bool {
    path.components().any(|part| match part {
        Component::Normal(value) => {
            let name = value.to_string_lossy();
            name == ".git"
                || name == "node_modules"
                || name == ".DS_Store"
                || name.ends_with(".tmp")
        }
        _ => false,
    })
}

fn add_directory(writer: &mut ZipWriter<File>, root: &Path, current: &Path) -> Result<(), String> {
    let entries = fs::read_dir(current).map_err(|e| e.to_string())?;
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        let relative = path.strip_prefix(root).map_err(|e| e.to_string())?;
        if is_excluded(relative) {
            continue;
        }
        let metadata = fs::symlink_metadata(&path).map_err(|e| e.to_string())?;
        if metadata.file_type().is_symlink() {
            continue;
        }
        let name = relative.to_string_lossy().replace('\\', "/");
        if metadata.is_dir() {
            writer
                .add_directory(format!("{name}/"), SimpleFileOptions::default())
                .map_err(|e| e.to_string())?;
            add_directory(writer, root, &path)?;
        } else if metadata.is_file() {
            writer
                .start_file(
                    name,
                    SimpleFileOptions::default().compression_method(CompressionMethod::Deflated),
                )
                .map_err(|e| e.to_string())?;
            let mut file = File::open(path).map_err(|e| e.to_string())?;
            std::io::copy(&mut file, writer).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
fn export_pack(project_dir: String, dest_file: String) -> Result<(), String> {
    let root = PathBuf::from(project_dir);
    if !root.is_dir()
        || root
            .file_name()
            .and_then(|s| s.to_str())
            .map(|s| !s.to_lowercase().ends_with(".lumio"))
            .unwrap_or(true)
    {
        return Err("Select a .lumio project folder to export.".into());
    }
    let dest = PathBuf::from(dest_file);
    let file = File::create(dest).map_err(|e| e.to_string())?;
    let mut zip = ZipWriter::new(file);
    add_directory(&mut zip, &root, &root)?;
    zip.finish().map_err(|e| e.to_string())?;
    Ok(())
}

fn safe_entry_path(name: &str) -> Result<PathBuf, String> {
    if name.is_empty()
        || name.starts_with('/')
        || name.starts_with('\\')
        || name.contains('\\')
        || name.contains(':')
    {
        return Err(format!("Unsafe absolute or malformed archive path: {name}"));
    }
    let path = Path::new(name);
    let mut clean = PathBuf::new();
    for component in path.components() {
        match component {
            Component::Normal(part) => clean.push(part),
            Component::CurDir => {}
            _ => return Err(format!("Unsafe archive path: {name}")),
        }
    }
    if clean.as_os_str().is_empty() {
        return Err(format!("Unsafe empty archive path: {name}"));
    }
    Ok(clean)
}

fn validate_project_documents(root: &Path) -> Result<(), String> {
    let manifest_path = root.join("lumio.json");
    let manifest: serde_json::Value = serde_json::from_slice(
        &fs::read(&manifest_path).map_err(|_| "Pack is missing root lumio.json".to_string())?,
    )
    .map_err(|e| format!("Invalid lumio.json: {e}"))?;
    if manifest.get("format").and_then(|v| v.as_str()) != Some("lumio-project")
        || manifest.get("formatVersion").and_then(|v| v.as_str()) != Some("1.0")
    {
        return Err("Unsupported or invalid Lumio project manifest.".into());
    }
    let files = manifest
        .get("files")
        .and_then(|v| v.as_object())
        .ok_or("Manifest has no files map")?;
    for key in ["design", "layout"] {
        let relative = files
            .get(key)
            .and_then(|v| v.as_str())
            .ok_or(format!("Manifest is missing {key} reference"))?;
        let path = safe_entry_path(relative)?;
        let value: serde_json::Value = serde_json::from_slice(
            &fs::read(root.join(path)).map_err(|e| format!("Cannot read {key}: {e}"))?,
        )
        .map_err(|e| format!("Invalid {key}: {e}"))?;
        let schema = if key == "design" { "3.0" } else { "1.0" };
        if value.get("schemaVersion").and_then(|v| v.as_str()) != Some(schema) {
            return Err(format!("Invalid {key} schema version."));
        }
        if key == "design"
            && (!value
                .get("components")
                .map(|v| v.is_array())
                .unwrap_or(false)
                || !value
                    .get("connections")
                    .map(|v| v.is_array())
                    .unwrap_or(false)
                || !value
                    .get("metadata")
                    .map(|v| v.is_object())
                    .unwrap_or(false))
        {
            return Err("Invalid design document structure.".into());
        }
        if key == "layout"
            && (!value.get("nodes").map(|v| v.is_object()).unwrap_or(false)
                || !value.get("edges").map(|v| v.is_object()).unwrap_or(false)
                || !value
                    .get("freehandStrokes")
                    .map(|v| v.is_array())
                    .unwrap_or(false)
                || !value
                    .get("shapeStyle")
                    .map(|v| v.is_object())
                    .unwrap_or(false))
        {
            return Err("Invalid layout document structure.".into());
        }
    }
    Ok(())
}

#[tauri::command]
fn import_pack(pack_file: String, temp_dir: String) -> Result<String, String> {
    let destination = PathBuf::from(temp_dir);
    if destination.exists() {
        return Err("Import staging directory already exists.".into());
    }
    fs::create_dir_all(&destination).map_err(|e| e.to_string())?;
    let result = (|| {
        let file = File::open(pack_file).map_err(|e| e.to_string())?;
        let mut archive =
            ZipArchive::new(file).map_err(|e| format!("Invalid .lumiopack archive: {e}"))?;
        if archive.len() > MAX_ENTRIES {
            return Err("Pack contains too many entries (limit 5000).".into());
        }
        let mut total = 0_u64;
        for index in 0..archive.len() {
            let mut entry = archive.by_index(index).map_err(|e| e.to_string())?;
            let enclosed = entry
                .enclosed_name()
                .ok_or_else(|| format!("Unsafe archive path: {}", entry.name()))?;
            let relative = safe_entry_path(&enclosed.to_string_lossy())?;
            if entry
                .unix_mode()
                .map(|mode| mode & 0o170000 == 0o120000)
                .unwrap_or(false)
            {
                return Err(format!(
                    "Symbolic links are not allowed in packs: {}",
                    entry.name()
                ));
            }
            let size = entry.size();
            if size > MAX_FILE_SIZE {
                return Err(format!("Archive entry exceeds 50 MB: {}", entry.name()));
            }
            if total.checked_add(size).ok_or("Archive size overflow")? > MAX_TOTAL_SIZE {
                return Err("Pack expands beyond 200 MB.".into());
            }
            let target = destination.join(relative);
            if entry.is_dir() {
                fs::create_dir_all(&target).map_err(|e| e.to_string())?;
                continue;
            }
            if let Some(parent) = target.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            let mut output = File::create(target).map_err(|e| e.to_string())?;
            let mut file_size = 0_u64;
            let mut buffer = [0_u8; 64 * 1024];
            loop {
                let count = entry.read(&mut buffer).map_err(|e| e.to_string())?;
                if count == 0 {
                    break;
                }
                file_size += count as u64;
                total += count as u64;
                if file_size > MAX_FILE_SIZE {
                    return Err(format!("Archive entry exceeds 50 MB: {}", entry.name()));
                }
                if total > MAX_TOTAL_SIZE {
                    return Err("Pack expands beyond 200 MB.".into());
                }
                output
                    .write_all(&buffer[..count])
                    .map_err(|e| e.to_string())?;
            }
            if file_size != size {
                return Err("Archive entry size did not match its header.".into());
            }
        }
        validate_project_documents(&destination)?;
        Ok(destination.to_string_lossy().to_string())
    })();
    if result.is_err() {
        let _ = fs::remove_dir_all(&destination);
    }
    result
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![greet, export_pack, import_pack])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Cursor;

    fn pack(entries: Vec<(&str, Vec<u8>, u32)>) -> Vec<u8> {
        let cursor = Cursor::new(Vec::new());
        let mut zip = ZipWriter::new(cursor);
        for (name, bytes, mode) in entries {
            let options = SimpleFileOptions::default().unix_permissions(mode);
            if mode & 0o170000 == 0o120000 {
                zip.add_symlink(name, String::from_utf8_lossy(&bytes), options)
                    .unwrap();
            } else {
                zip.start_file(name, options).unwrap();
                zip.write_all(&bytes).unwrap();
            }
        }
        zip.finish().unwrap().into_inner()
    }
    fn valid_entries() -> Vec<(&'static str, Vec<u8>, u32)> {
        vec![
            ("lumio.json", br#"{"format":"lumio-project","formatVersion":"1.0","files":{"design":"design.json","layout":"layout.json"}}"#.to_vec(), 0o100644),
            ("design.json", br#"{"schemaVersion":"3.0","metadata":{},"components":[],"connections":[]}"#.to_vec(), 0o100644),
            ("layout.json", br#"{"schemaVersion":"1.0","nodes":{},"edges":{},"freehandStrokes":[],"shapeStyle":{}}"#.to_vec(), 0o100644),
        ]
    }
    fn import_bytes(bytes: Vec<u8>) -> Result<String, String> {
        static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let id = format!(
            "lumio-import-test-{}-{}",
            std::process::id(),
            NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        );
        let dir = std::env::temp_dir().join(id);
        let archive = dir.with_extension("zip");
        fs::write(&archive, bytes).unwrap();
        let result = import_pack(
            archive.to_string_lossy().into(),
            dir.to_string_lossy().into(),
        );
        let _ = fs::remove_file(archive);
        result
    }
    #[test]
    fn rejects_parent_traversal() {
        assert!(safe_entry_path("../escape").is_err());
        let mut e = valid_entries();
        e.push(("../escape", vec![1], 0o100644));
        assert!(import_bytes(pack(e)).is_err());
    }
    #[test]
    fn rejects_absolute_paths() {
        assert!(safe_entry_path("/escape").is_err());
        let mut e = valid_entries();
        e.push(("/escape", vec![1], 0o100644));
        assert!(import_bytes(pack(e)).is_err());
    }
    #[test]
    fn rejects_symlinks() {
        let mut e = valid_entries();
        e.push(("link", vec![1], 0o120777));
        assert!(import_bytes(pack(e)).unwrap_err().contains("Symbolic"));
    }
    #[test]
    fn rejects_oversized_file() {
        let mut e = valid_entries();
        e.push(("big", vec![0; (MAX_FILE_SIZE + 1) as usize], 0o100644));
        assert!(import_bytes(pack(e)).unwrap_err().contains("50 MB"));
    }
    #[test]
    fn rejects_too_many_entries() {
        let mut e = valid_entries();
        for i in 0..MAX_ENTRIES {
            e.push((
                Box::leak(format!("x{i}").into_boxed_str()),
                vec![],
                0o100644,
            ));
        }
        assert!(import_bytes(pack(e)).unwrap_err().contains("too many"));
    }
    #[test]
    fn rejects_missing_manifest() {
        let e = vec![("design.json", vec![], 0o100644)];
        assert!(import_bytes(pack(e)).unwrap_err().contains("lumio.json"));
    }

    #[test]
    fn export_then_import_preserves_project_files_and_skips_temporary_files() {
        static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let test_root = std::env::temp_dir().join(format!(
            "lumio-pack-roundtrip-{}-{}",
            std::process::id(),
            NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        let project = test_root.join("Roundtrip.lumio");
        let staged = test_root.join("Imported.lumio");
        let pack_path = test_root.join("Roundtrip.lumiopack");
        fs::create_dir_all(project.join("assets")).unwrap();
        fs::write(project.join("lumio.json"), br#"{"format":"lumio-project","formatVersion":"1.0","files":{"design":"design.json","layout":"layout.json"}}"#).unwrap();
        fs::write(
            project.join("design.json"),
            br#"{"schemaVersion":"3.0","metadata":{},"components":[],"connections":[]}"#,
        )
        .unwrap();
        fs::write(project.join("layout.json"), br#"{"schemaVersion":"1.0","nodes":{},"edges":{},"freehandStrokes":[],"shapeStyle":{}}"#).unwrap();
        fs::write(project.join("assets/image.bin"), [1_u8, 2, 3]).unwrap();
        fs::write(project.join("scratch.tmp"), b"omit").unwrap();
        fs::create_dir_all(project.join("node_modules")).unwrap();
        fs::write(project.join("node_modules/package.json"), b"omit").unwrap();
        export_pack(
            project.to_string_lossy().into(),
            pack_path.to_string_lossy().into(),
        )
        .unwrap();
        import_pack(
            pack_path.to_string_lossy().into(),
            staged.to_string_lossy().into(),
        )
        .unwrap();
        for name in [
            "lumio.json",
            "design.json",
            "layout.json",
            "assets/image.bin",
        ] {
            assert_eq!(
                fs::read(project.join(name)).unwrap(),
                fs::read(staged.join(name)).unwrap()
            );
        }
        assert!(!staged.join("scratch.tmp").exists());
        assert!(!staged.join("node_modules").exists());
        fs::remove_dir_all(test_root).unwrap();
    }
}
