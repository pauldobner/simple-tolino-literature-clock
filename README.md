# Simple Literature Clock for Tolino

A lightweight, offline-capable literature clock optimized for eReaders (specifically Tolino Vision 2) using the Fully Kiosk Browser.

The website is designed to be used in Fullscreen mode and uses simple HTML, CSS, and JavaScript to support the older browser engines often found on these devices.

## Features
- Displays literary quotes matching the current time.
- Offline (no internet required).
- Optimized for eInk screens (high contrast, large text).
- Multilingual support (English, German, or Both).
- Settings menu (click the gear icon).

## Tolino Setup & App Installation

To run this clock effectively as a dedicated display, you generally need a way to install standard Android apps.

### Sources & Downloads
This project relies on the method described in the following tutorial (German) to install apps without root:
[Tolino eReader Apps ohne Root installieren - ALLESebook.de](https://allesebook.de/anleitung/tolino-ereader-apps-ohne-root-installieren-anleitung-982971/)

**Download:** `ALLESebook.de_tolino-4.x_app-package.zip` (from the tutorial link above).

**APKs included/needed:**
*   `z_daxia.virtualsoftkeys_10.apk`
*   `z_simple.ink.launcher.1.2.apk`
*   `z_org.brandroid.openmanager_212.apk`
*   `Fully-Kiosk-Browser-v1.44.1.apk` (or similar version)
*   

The Fully Kiosk Browser must be downloaded separately from the [Fully Kiosk website](https://www.fully-kiosk.com/files/2021/10/Fully-Kiosk-Browser-v1.44.1.apk). This is the version for Android 4.4, which is not longer supported by newer versions of the app.
Further infos here: [FAQ on Android 4.4 support](https://www.fully-kiosk.com/en/#faq-android44)


### Installation Methods
You can install these using the "No ADB" method described in the ALLESebook tutorial, or use ADB (Android Debug Bridge) if you are comfortable with the command line.

<details>
<summary><strong>👇 Linux ADB Connection Setup (Click to Expand)</strong></summary>

If you prefer using ADB on Linux, follow these steps to set up the connection and install the apps.

### 1. User Permissions
Add your current user to the `plugdev` group to allow USB device access.
```bash
sudo usermod -aG plugdev $USER
```
*Note: You must log out and log back in (or run `newgrp plugdev`) for this to take effect.*

### 2. Udev Rules
Create a rule file to grant the `plugdev` group permission to access these specific USB vendors.

Create the file:
```bash
sudo nano /etc/udev/rules.d/51-android.rules
```

Add the following content:
```udev
# Google (0x18d1)
SUBSYSTEM=="usb", ATTR{idVendor}=="18d1", MODE="0660", GROUP="plugdev"
# Allwinner / Generic (0x1F3A)
SUBSYSTEM=="usb", ATTR{idVendor}=="1f3a", MODE="0660", GROUP="plugdev"
# Vendor Specific (0x1f85)
SUBSYSTEM=="usb", ATTR{idVendor}=="1f85", MODE="0660", GROUP="plugdev"
```

Reload the rules:
```bash
sudo udevadm control --reload-rules
sudo udevadm trigger
```

### 3. ADB Configuration
Register the vendor IDs in your local ADB configuration. These IDs come from the tutorial's bat scripts.
```bash
mkdir -p ~/.android
echo "0x1f85" >> ~/.android/adb_usb.ini
echo "0x18d1" >> ~/.android/adb_usb.ini
echo "0x1F3A" >> ~/.android/adb_usb.ini
```

### 4. Fix Ownership (If `sudo` was used)
If you previously ran ADB with `sudo`, reclaim ownership of your config files so the normal user can read them.
```bash
sudo adb kill-server
sudo chown -R $USER:$USER ~/.android
```

### 5. Connect
Restart the server as your normal user. Ensure your device has USB Debugging enabled.
```bash
adb start-server
adb devices
```

### 6. Install each APK
Run the install command for each APK file:
```bash
adb install path/to/z_daxia.virtualsoftkeys_10.apk
adb install path/to/z_simple.ink.launcher.1.2.apk
adb install path/to/z_org.brandroid.openmanager_212.apk
adb install path/to/Fully-Kiosk-Browser-v1.44.1.apk
``` 

</details>

## Clock Installation on Device

Once you have your browser (Fully Kiosk) installed:

1.  Connect your Tolino to your computer via USB.
2.  Copy the entire `simple_tolino_clock` folder to the root of the Tolino's storage.
3.  Disconnect USB.
4.  On the Tolino, open **Fully Kiosk Browser**.
5.  Enter the URL: 
    ```
    file:///sdcard/simple_tolino_clock/index.html
    ```
    *(Note: The path might vary. It could be `/mnt/sdcard/...` depending on the device OS version).*

## Credits & Inspiration

*   **Inspiration for E-Reader usage:** [Literary Clock Made From E-reader (Instructables)](https://www.instructables.com/Literary-Clock-Made-From-E-reader/)
*   **Original Projects:** 
    *   [JohannesNE/literature-clock](https://github.com/JohannesNE/literature-clock)
    *   [cdmoro/literature-clock](https://github.com/cdmoro/literature-clock)
*   **Data Source:** The quote databases (`quotes.en-US.csv` and `quotes.de-DE.csv`) were sourced from [cdmoro/literature-clock](https://github.com/cdmoro/literature-clock).