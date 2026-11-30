## [Unreleased]

## [0.2.16] - 2026-11-30

### Fixed

- Simple Form `KubikTagsInput` no longer lives under `app/inputs` (Zeitwerk eager load expected the constant even when `simple_form` is absent). Load it via `ActiveSupport.on_load(:simple_form)` from `lib/` instead.

## [0.2.15] - 2026-11-30

### Added

- Ordered record list Formtastic input (`as: :kubik_ordered_record_list`), Ruby helpers, admin partial/SCSS, and `kubik-ordered-record-list` Stimulus controller.
- Generator `kubik:interface_elements:ordered_record_list`.

### Package

- Bump `@kubik-cms/interface_elements` to **0.1.19** (`npm run build` in `package/`, then `bin/kubik-gems sync --link-js` in host apps).

## [0.2.14] - 2026-11-06

### Added

- Dart Sass `admin_sass_entry` (no CSS `@import` of `components/index.css`).
- Active Admin head prepend on `to_prepare` so Material Symbols load even when Active Admin is already loaded.

### Package

- `@kubik-cms/interface_elements` **0.1.18** — version bump; rebuild `package/` when JS changes land.

## [0.2.13] - 2026-11-04

### Changed

- Modal controller: honour `data-kubik-modal-frame-id` when loading Turbo frame content; safer teardown when closing.
- Offcanvas controller: improved focus trap, backdrop handling, and panel visibility when nested in tabbed admin layouts.
- Tabbed panels controller: clearer error surfacing for invalid pane targets.
- Admin fieldset, filter/tag, and offcanvas SCSS tweaks for WYSIWYG widget panels.

### Package

- `@kubik-cms/interface_elements` **0.1.17** — rebuild `package/` after pull.

## [0.2.11] - 2026-09-28

### Added

- Social link preview cards for admin (`render_kubik_social_share_preview`, `render_kubik_social_share_previews`) with styles.
- `KubikInterfaceElements::FiltersHelper` (filter bar partials + plain HTML fallbacks).

## [0.2.10] - 2026-09-28

### Changed

- Gem version lives in `KubikInterfaceElements::VERSION`.

## [0.2.9] - 2026-09-28

### Added

- Active Admin head prepend (Material Symbols + viewport) via engine initializer.
- Configurable modal Turbo Frame id: `data-kubik-modal-frame-id` on open triggers (default `kubik_modal_frame`).

### Changed

- Modal shell no longer hardcodes `kubik_media_library_modal_frame`; domain gems pass the frame id.

## [0.2.8] - 2026-09-28

### Added

- `filter_toggle_group` partial and `.kubik-interface-toggle-group` styles for segmented filter controls.
- `kubik-filter-tags-section` Stimulus controller to disable tag inputs when "Untagged only" is checked.
- `filter_tags` optional `untagged_name` / `untagged_checked` locals for combined tags row layout.

- Tag field partials (`tags_field`, `tags_field_control`) and filter/tag interface partials moved into the gem.
- `KubikInterfaceElements::TagsFieldRenderer` and `TagsFieldHelper` with plain-text fallback.
- Formtastic `as: :'kubik/tags'` (`Kubik::TagsInput`) and Simple Form `as: :kubik_tags` (`KubikTagsInput`).

## [0.1.4] - 2021-06-04

- Changes to syntax for instantiation methods in model

## [0.1.0] - 2021-06-04

- Initial release
