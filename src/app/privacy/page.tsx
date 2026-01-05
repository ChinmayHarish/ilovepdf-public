export default function PrivacyPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl">
            <h1 className="text-4xl font-bold mb-8 text-gray-900">Privacy Policy</h1>
            <div className="prose prose-lg text-gray-600">
                <p className="mb-4">Last Updated: {new Date().toLocaleDateString()}</p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">1. Information We Collect</h2>
                <p className="mb-4">
                    When you use our services, we may collect files you upload for processing.
                    We do not store your files permanently. They are automatically deleted after a short period.
                </p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">2. How We Use Your Information</h2>
                <p className="mb-4">
                    We use your uploaded files solely for the purpose of performing the requested operations (e.g., merging, splitting, converting).
                    We do not analyze the content of your files for advertising purposes.
                </p>

                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">3. Data Security</h2>
                <p className="mb-4">
                    We implement appropriate technical and organizational measures to protect your files against unauthorized access, alteration, or destruction.
                </p>
            </div>
        </div>
    );
}
