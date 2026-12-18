# Profile & Post Management App

A full-stack social posting and user authentication web application built with **Node.js**, **Express.js**, **MongoDB/Mongoose**, **EJS**, and **Tailwind CSS**. Users can register, log in, upload a custom profile picture, create posts, like posts, and edit their content with JWT-based route protection.

## Features

- **User Authentication:** Register, login, and logout using `bcrypt` password hashing and JWT tokens stored in cookies (`cookie-parser`).
- **Protected Routes:** Custom `isLoggedIn` middleware verifying JWT sessions and attaching `req.user` to protected routes.
- **Profile Picture Uploads:** Disk-based image uploads via **Multer** using cryptographic random filenames saved to `public/image/uploads`.
- **Post Management (CRUD):** Create posts, edit existing posts, and toggle likes dynamically.
- **Input Validation:** Server-side trimming and empty/whitespace-only post validation on `/post`, paired with client-side `required` checks.
- **Responsive UI:** Styled with Tailwind CSS and rendered server-side via EJS templates.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth & Security:** bcrypt, jsonwebtoken (JWT), cookie-parser
- **File Uploads:** Multer
- **Frontend:** EJS, Tailwind CSS

## Project Structure

   # Multer disk storage configuration
   # User schema (references post IDs & avatar)
   # Post schema (content, user, likes)


   # Uploaded profile pictures
   # User profile & post feed template
   # Express server & route handlers

   ## Author

- **Ayush Singh** — [@AyushSingh-git43](https://github.com/AyushSingh-git43)