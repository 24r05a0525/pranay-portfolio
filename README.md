# Pranay Kumar Portfolio

React and Express portfolio for Pranay Kumar. The Contact section links directly to the portfolio owner's email and LinkedIn profile.

## Local development

Install dependencies and start the frontend:

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Update `email` and `linkedin` in `client/src/data/profile.json` to change the contact address and LinkedIn profile used across the portfolio. The Contact Me button opens a new email draft; the LinkedIn button opens the profile in a new tab.

## Portfolio content management

Use the **Manage** button in the site navigation to add or delete projects, certifications, and skills. Certificate files can be uploaded as PDFs or images up to 2 MB. Changes are saved to the current browser's local storage and do not update the deployed site for other visitors. Export a JSON backup from the editor, then update the matching files under `client/src/data/` and redeploy to publish changes.

## JSON maintenance

Update these files in `client/src/data/`:

- `profile.json`
- `skills.json`
- `projects.json`
- `certifications.json`
- `internships.json`
- `education.json`

To add or delete an item, add or remove an object in the matching JSON array.
The React components automatically render the updated content after a rebuild.

Resume: `client/public/assets/Pranay_Kumar_Resume.pdf`

Portrait: `client/public/assets/pranay-profile.png`

Certificates: `client/public/certificates/`

## Deployment

The root `render.yaml` defines the frontend static site and Express health-check service as Render services. Connect this repository to Render and create a Blueprint from that file.

## Vercel deployment

Import this repository into Vercel with the repository root as the project root. Vercel builds the Vite frontend using the root `vercel.json`; the contact links need no API, environment variables, or third-party email service.

Push the updated code to the Git branch connected to Vercel. Vercel will build and deploy that commit automatically; if automatic deployments are disabled, trigger a deployment from the Vercel project dashboard.
