npm run test
# PawPals - Find Your New Best Friend

This is a Next.js application built with Firebase Studio. It's a marketplace for adopting puppies, allowing users to browse listings and breeders to post new pups for sale.

## Getting Started

To run this project on your local machine, follow these steps:

### Prerequisites

You need to have [Node.js](https://nodejs.org/) (version 20 or later) and npm installed on your system.

### Installation

1.  Clone the repository or download the source code to your local machine.
2.  Navigate into the project directory using your terminal:
    ```bash
    cd <project-directory>
    ```
3.  Install the necessary dependencies using npm:
    ```bash
    npm install
    ```

### Running the Development Server

Once the dependencies are installed, you can start the development server:

```bash
npm run dev
```

This will launch the application in development mode. You can view it by opening [http://localhost:9002](http://localhost:9002) in your web browser.

### Firebase Setup

This project is configured to use Firebase for its backend services (Authentication and Firestore Database).

-   **Development:** When you run the app locally, it will use mock data for the puppy listings. This allows you to work on the UI without needing a live Firebase connection.
-   **Production:** The live application connects to a Firebase project. If you want to connect to your own Firebase project for local development, you will need to:W
    1.  Create a project in the [Firebase Console](https://console.firebase.google.com/).
    2.  Enable Firestore and Firebase Authentication.
    3.  Get your project's Firebase configuration object and update the `src/firebase/config.ts` file.
