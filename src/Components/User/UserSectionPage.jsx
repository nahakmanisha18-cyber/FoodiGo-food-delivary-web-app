export default function UserSectionPage({ title, description }) {
    return (
        <section className="user-content-card">
            <p className="user-content-eyebrow">Your account</p>
            <h2>{title}</h2>
            <p>{description}</p>
        </section>
    );
}
