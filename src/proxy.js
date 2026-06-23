import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';


const privateRoutes=['/dashboard']

// This function can be marked `async` if using `await` inside
export async function proxy(req) {
    const token = await getToken({ req });
    const reqPath=req.nextUrl.pathname
    const isAuthenticated = Boolean(token)
    const isUser=token?.role==='user'
    const isPrivate = privateRoutes.some(route => reqPath.startsWith(route))
    


    // logic for private route only
    if (!isAuthenticated && isPrivate) {
        // const callbackUrl
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('callbackUrl', reqPath);
        return NextResponse.redirect(loginUrl);
    }


    console.log({isAuthenticated,isUser,reqPath,isPrivate});
    // return NextResponse.redirect(new URL('/', request.url));
    return NextResponse.next();
    
}

// Alternatively, you can use a default export:
// export default function proxy(request) { ... }

export const config = {
  matcher: '/dashboard/:path*',
};
