use std::sync::atomic::{AtomicIsize, Ordering};

#[cfg(target_os = "windows")]
use windows::Win32::UI::WindowsAndMessaging::{
    SetWindowsHookExW, UnhookWindowsHookEx, CallNextHookEx,
    WH_KEYBOARD_LL, KBDLLHOOKSTRUCT, HC_ACTION, HHOOK
};
#[cfg(target_os = "windows")]
use windows::Win32::Foundation::{LRESULT, WPARAM, LPARAM};

static HOOK_HANDLE: AtomicIsize = AtomicIsize::new(0);

#[cfg(target_os = "windows")]
unsafe extern "system" fn keyboard_hook_proc(ncode: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    if ncode == HC_ACTION as i32 {
        let kbd_struct = &*(lparam.0 as *const KBDLLHOOKSTRUCT);
        let vk = kbd_struct.vkCode;
        let flags = kbd_struct.flags.0;
        
        // LLKHF_ALTDOWN is bit 5 of the flags
        let is_alt_pressed = (flags & 32) != 0; 
        
        // Check control state using GetAsyncKeyState
        let is_ctrl_pressed = windows::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState(
            windows::Win32::UI::Input::KeyboardAndMouse::VK_CONTROL.0 as i32
        ) < 0;

        let is_win_pressed = vk == 91 || vk == 92; // VK_LWIN or VK_RWIN
        let is_tab = vk == 9; // VK_TAB
        let is_esc = vk == 27; // VK_ESCAPE

        // Block specific system combinations
        if is_win_pressed || 
           (is_alt_pressed && is_tab) || // Alt + Tab
           (is_alt_pressed && is_esc) || // Alt + Esc
           (is_ctrl_pressed && is_esc)   // Ctrl + Esc
        {
            return LRESULT(1); // Block input
        }
    }
    
    // Pass to next hook
    CallNextHookEx(None, ncode, wparam, lparam)
}

pub fn install_hook() {
    #[cfg(target_os = "windows")]
    {
        unsafe {
            // Check if already hooked
            if HOOK_HANDLE.load(Ordering::SeqCst) != 0 {
                return;
            }
            
            if let Ok(hook) = SetWindowsHookExW(
                WH_KEYBOARD_LL,
                Some(keyboard_hook_proc),
                None,
                0
            ) {
                HOOK_HANDLE.store(hook.0 as isize, Ordering::SeqCst);
                println!("Low-level keyboard hook installed.");
            } else {
                eprintln!("Failed to install low-level keyboard hook.");
            }
        }
    }
}

pub fn uninstall_hook() {
    #[cfg(target_os = "windows")]
    {
        let handle_val = HOOK_HANDLE.swap(0, Ordering::SeqCst);
        if handle_val != 0 {
            unsafe {
                let hook = HHOOK(handle_val as _);
                let _ = UnhookWindowsHookEx(hook);
                println!("Low-level keyboard hook removed.");
            }
        }
    }
}
