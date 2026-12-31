# Khulna to Koyra — Bangladesh Local Bus Simulator

A Stage 1 Godot 4 prototype for an Android-oriented 3D local bus driving simulator.

## Project status
This is an early prototype. It includes:
- A basic main menu
- A procedurally built placeholder 3D road environment
- A simple locally modeled bus
- Basic driving controls and two camera views
- On-screen touch controls
- Bengali UI labels

**Important:** The current road is a placeholder test environment, not a verified real-world Khulna-to-Koyra map. Traffic, passenger pickup, accurate route geometry, and several planned simulator features are not implemented yet.

## Open the project
1. Extract this ZIP file.
2. Open Godot 4.x.
3. Choose **Import** and select the `project.godot` file in this folder.
4. Open the project, then press **F6** only to run the current scene; press **F5** to run the configured main project.
5. The main scene is `scenes/main_menu.tscn`.

## Controls
- W: Accelerator
- S: Brake
- A / D: Steer
- Space: Handbrake
- R: Toggle forward/reverse (while nearly stopped)
- C: Switch camera
- Z: Change chase-camera distance
- Esc: Return to menu

## Android
Android export requires Godot's export templates and Android build setup. The project has not yet been exported or tested as an APK.
