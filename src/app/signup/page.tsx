import { SignupForm } from "@/components/auth/signup-form";
import { PawPrint } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignupPage() {
  return (
    <div className="container flex min-h-[calc(100vh-10rem)] items-center justify-center py-12">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
          <PawPrint className="mx-auto h-10 w-10 mb-2"/>
          <CardTitle className="text-2xl">Join the PawPals Family</CardTitle>
          <CardDescription>
            Create an account to start your adoption journey.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
        </CardContent>
      </Card>
    </div>
  );
}
