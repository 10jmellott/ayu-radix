use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfo {
    pub platform: &'static str,
    pub arch: &'static str,
    pub runtime: &'static str,
    pub app_version: &'static str,
}

#[tauri::command]
fn get_system_info() -> SystemInfo {
    SystemInfo {
        platform: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        runtime: "Tauri v2 Native",
        app_version: env!("CARGO_PKG_VERSION"),
    }
}

#[tauri::command]
fn sync_window_theme(window: tauri::Window, mode: String) -> Result<String, String> {
    let title = format!("Ayu Radix ({mode}) — Nuxt + Tauri Template");
    window.set_title(&title).map_err(|e| e.to_string())?;
    Ok(title)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_system_info, sync_window_theme])
        .run(tauri::generate_context!())
        .expect("error while running Ayu Radix Tauri application");
}
