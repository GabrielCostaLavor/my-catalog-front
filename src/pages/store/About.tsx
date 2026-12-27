import { useStoreTemplate } from "./StoreShell";

const AboutPage = () => {
  const { About } = useStoreTemplate();
  return <About />;
};

export default AboutPage;
