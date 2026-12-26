const paths = {
  home: 'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
  logout: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  eye: 'M2 12q10-16 20 0-10 16-20 0Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  hide: 'M3 3l18 18M10 5a12 12 0 0 1 12 7l-3 4M6 6l-4 6q6 9 14 6M10 10a3 3 0 0 0 4 4',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  send: 'M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3',
  bell: 'M6 10a6 6 0 1 1 12 0v4l2 3H4l2-3ZM10 20q2 2 4 0M12 3V2',
  image: 'M3 4h18v16H3z M3 16l6-6 6 6 3-3 3 3M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  lens: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  brush: 'M5 15 16 4a2.8 2.8 0 0 1 4 4L9 19M5 15l4 4-6 2ZM13 7l4 4',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',
  plus: 'M4 12h16M12 4v16',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6',
  tray: 'M3 14 6 5h12l3 9v5H3zM3 14h5l1 2h6l1-2h5',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.3',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  chat: 'M4 16a9 8.5 0 1 1 5 3L3 21Z M8 12h.2m3.9 0h.2m3.9 0h.2',
  next: 'M5 12h14m-6-6 6 6-6 6',
  prev: 'M19 12H5m6 6-6-6 6-6',
  open: 'M5 19 19 5M6 5h13v13',
  compare: 'M4 4h6v16H4zM14 4h6v16h-6z',
  menu: 'M2 5h20M2 12h20M2 19h20',
  close: 'M5 5l14 14M5 19 19 5',
};

export function StudioIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
