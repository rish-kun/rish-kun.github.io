import World from "@/components/World";
import Plain from "@/components/Plain";

export default function Page() {
  return (
    <main>
      <a className="skip" href="#plain">
        Skip to the plain view: projects, resume and contact
      </a>
      <World />
      <Plain />
    </main>
  );
}
