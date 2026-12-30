import { BsGithub, BsLinkedin } from "react-icons/bs";

const about = {
  name: "Hung Nguyen",
  title: "Lead Software Engineer",
  company: "Venera AI",
  location: "New York",
  status: "Shipping",
  email: "contact@hungnguyen.dev",
  socialLinks: [
    {
      name: "GitHub",
      url: "https://github.com/nthungdev",
      Icon: BsGithub,
    },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/nthungdev/",
      Icon: BsLinkedin,
    },
  ],
  /** File in `public/`. */
  resumePdf: "/hung-nguyen-resume.pdf",
};

export default about;
