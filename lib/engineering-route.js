export const engineeringRoute = '/ingenierie-services';
export const engineeringSource = 'enerconseils/index.html';

// Rewrite the former entry page only. Separate atlas and service URLs retain their routing.
export function withEngineeringRoute(body) {
  return body.replace(/(["'`>])((?:https:\/\/(?:www\.)?enertchad\.com)?)\/enerconseils(?:\/(?:index(?:\.html)?)?)?(?=[#?"'`<])/g,
    (_, boundary, origin) => boundary + origin + engineeringRoute);
}
