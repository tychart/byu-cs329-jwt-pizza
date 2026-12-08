import { useLocation, useNavigate } from "react-router";

function useBreadcrumbPath(sibling?: string) {
	const location = useLocation();
	let newPath = location.pathname.substring(
		0,
		location.pathname.lastIndexOf("/"),
	);
	if (sibling) {
		newPath = `${newPath}/${sibling}`;
	} else if (newPath === "") {
		newPath = "/";
	}
	return newPath;
}

function useBreadcrumb(sibling?: string) {
	const location = useLocation();
	const navigate = useNavigate();
	const newPath = useBreadcrumbPath(sibling);

	const navigateByBreadcrumb = () => {
		navigate(newPath, { state: location.state });
	};

	return navigateByBreadcrumb;
}

export { useBreadcrumb, useBreadcrumbPath };
