# PetCare Together 🐾

A simple, open-source pet-care planner for families and households. Keep everyday responsibilities in one place so everyone can see what needs to be done.

## Features

- Add pets and identify them by type.
- Create care tasks for feeding, walks, water, grooming, medication, and more.
- Add a time and an assigned person to each task.
- Mark tasks as completed.
- Set tasks to repeat daily or weekly. Recurring tasks reset automatically when their next period begins.
- Delete tasks you no longer need.
- Filter tasks by status.
- See a quick summary of completed and outstanding tasks.
- Automatically save data in the current browser using `localStorage`.

## Run locally

No build tools or dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. Add your pets and create care tasks.

For a local development server, you can use the VS Code Live Server extension or run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Privacy and current limitations

This starter version stores information locally in the browser. It does not create accounts, sync data between devices, send notifications, or share information with other household members. Do not use the demo as the only record for time-critical care.

## Roadmap

- [x] Daily and weekly recurring schedules
- [ ] Household accounts and shared syncing
- [ ] Reminder notifications
- [ ] Weekly care history
- [ ] Accessibility and usability improvements
- [ ] Automated tests

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Small improvements, bug reports, documentation fixes, and accessibility suggestions are all appreciated.

## License

This project is released under the MIT License. See [LICENSE](LICENSE).

## Project status

Early prototype. The project is useful for trying out a basic workflow, but it is not yet a full multi-user family app.
