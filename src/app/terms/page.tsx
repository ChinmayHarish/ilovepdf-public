export default function TermsPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl">
            <h1 className="text-4xl font-bold mb-8 text-gray-900">Terms of Use</h1>
            <div className="prose prose-lg text-gray-600">
                <p className="mb-4">Welcome to iLovePDF Clone. By using our website, you agree to these terms.</p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">1. Acceptance of Terms</h2>
                <p className="mb-4">
                    By accessing or using our service, you agree to be bound by these Terms of Use and our Privacy Policy.
                </p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">2. Use of Service</h2>
                <p className="mb-4">
                    You agree to use the service only for lawful purposes. You are responsible for all content you upload.
                    Do not upload illegal, offensive, or malicious content.
                </p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">3. Limitation of Liability</h2>
                <p className="mb-4">
                    We are not liable for any damages resulting from the use or inability to use our tools, including loss of data.
                    Please keep backups of your original files.
                </p>
            </div>
        </div>
    );
}
