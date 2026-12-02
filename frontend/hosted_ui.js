/* Included only by the hosted Python handler. Local wording and behavior stay local. */
window.FITNESSOS_HOSTED = true;
(() => {
  const intro = document.querySelector('[data-view="home"] .page-heading p');
  if (intro) intro.textContent = 'Your records are saved to your private account. Keep an exported backup too.';
  const exerciseIntro = document.querySelector('[data-view="exercises"] .page-heading p');
  if (exerciseIntro) exerciseIntro.textContent = 'Keep your most used exercises close. Favorites are saved to your account.';
  const backupIntro = document.querySelector('[data-view="backup"] .page-heading p');
  if (backupIntro) backupIntro.textContent = 'Download a backup and verify recovery before relying on the app for personal records.';
  const backupText = document.querySelector('.backup > p');
  if (backupText) backupText.textContent = 'Download your sets, favorites, body, meals, journal, foods, workouts and workspace as JSON. Hosted photos are excluded: download each image from Photos as well. Restore previews the JSON and requires an empty account; uploads are limited to 3.5 MB. Downloaded files are not encrypted.';
  const unlock = document.querySelector('#backup-unlock-form');
  if (unlock) unlock.hidden = true;
  document.addEventListener('journal-ready', () => {
    const heading = document.querySelector('[data-view="photos"] .page-heading p');
    if (heading) heading.textContent = 'Your photos are private to your account. The gallery hides when you leave this page; this screen curtain is not an additional sign-in step.';
    const label = document.querySelector('#photo-unlock-form label');
    if (label) label.hidden = true;
    const password = document.querySelector('#photo-unlock-form [name="password"]');
    if (password) password.required = false;
    const button = document.querySelector('#photo-unlock-form button');
    if (button) button.textContent = 'Open gallery';
    const note = document.querySelector('#photo-form .muted');
    if (note) note.textContent = 'Images are resized to at most 1600 pixels and saved as JPEG in private account storage. Downloaded JSON backups exclude hosted photos.';
  });
})();
