import { Link } from "react-router-dom";
import { subjectFor } from "../data/catalog.js";

export default function Breadcrumbs({ item }) {
  const subject = subjectFor(item.subject);
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span>/</span>
      <Link to={`/subjects/${subject.id}`}>{subject.short}</Link>
      <span>/</span>
      <span>{item.category}</span>
      <span>/</span>
      <strong>{item.title}</strong>
    </nav>
  );
}
