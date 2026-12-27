import { Link } from '@tanstack/react-router'

import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { authClient } from '#/lib/auth-client.ts'

type UserNavbarUser = {
  name: string
}

type UserNavbarProps =
  | {
      user?: null
    }
  | {
      user: UserNavbarUser
      onLogout: () => void
    }

const navLinkClassName =
  'inline-flex min-h-11 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3'

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return initials || 'U'
}

export function UserNavbar(props: UserNavbarProps) {
  const { data: session } = authClient.useSession()
  const user = session?.user

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-2 sm:grid-cols-[1fr_auto_1fr] sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="JobRec home"
          className="row-start-1 justify-self-start rounded-sm text-xl font-bold tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          JobRec
        </Link>

        <nav
          aria-label="Main navigation"
          className="col-span-2 row-start-2 flex w-full flex-wrap justify-center gap-1 sm:col-span-1 sm:col-start-2 sm:row-start-auto sm:w-auto sm:gap-2"
        >
          <Link to="/" className={navLinkClassName}>
            Home
          </Link>
          <Link to="/resume/new" className={navLinkClassName}>
            Resume Builder
          </Link>
          <a href="/about" className={navLinkClassName}>
            About
          </a>
          <a href="/help" className={navLinkClassName}>
            Help
          </a>
        </nav>

        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-2 sm:col-start-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Open account menu for ${user.name}`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Avatar
                  aria-hidden="true"
                  className="size-11 bg-primary text-primary-foreground"
                >
                  <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="max-w-52 truncate">
                    {user.name}
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    render={<Link to="/profile" />}
                    className="min-h-11 cursor-pointer"
                  >
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link to="/resumes" />}
                    className="min-h-11 cursor-pointer"
                  >
                    Resumes
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<a href="/applications" />}
                    className="min-h-11 cursor-pointer"
                  >
                    Application History
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    className="min-h-11 cursor-pointer"
                    onClick={() => authClient.signOut()}
                  >
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                render={<Link to="/login" />}
                nativeButton={false}
                variant="ghost"
                size="lg"
                className="h-11 min-h-11 px-3"
              >
                Log In
              </Button>
              <Button
                render={<Link to="/registration" />}
                nativeButton={false}
                size="lg"
                className="h-11 min-h-11 px-3"
              >
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
