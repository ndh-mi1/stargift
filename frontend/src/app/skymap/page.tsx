import SkyMapClient from "./SkyMapClient";

export const metadata = {
  title: "STARGIFT - Interactive 3D Sky Map",
  description: "Explore the galaxy and find your named stars.",
};

export default function SkyMapPage() {
  return <SkyMapClient />;
}
