<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## For Html components
Before manually creating a new component
- check if the components is already exist or not in src/components/ui/
- if it doesn't exist use shadcn skills to import the components
- if the components doesn't exist then only create it manually
- Do not use <a> tag instead use <Link> for navigation
- All the page related compnents should be in Pages Folder for eg : Home,HomeSkeleton etc all should be inside page/home/Home.tsx,HomeSkeleton.tsx

## Package Manager
 - pnpm for installing and managing all the packages

## Designing/Creating new pages
- use ui-ux-pro-max skills to design the pages
- if the pages needs component make sure to create the component on seperate file then import it instead     of writing in the same file
- while using icons use react-icons/fa6 or react-icons/fa5 package icons for it 



## Server
- Check if the server is already running or not before running the application 
- If the server is running used the already running server in http://localhost:3000/ else run the server 
