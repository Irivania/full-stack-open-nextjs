import RegisterForm from "./RegisterForm"

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        Register
      </h2>
      <RegisterForm />
    </div>
  )
}
