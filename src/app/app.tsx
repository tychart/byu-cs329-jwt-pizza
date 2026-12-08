import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import Breadcrumb from "../components/breadcrumb";
import { Role, type User } from "../service/pizzaService";
import { pizzaService } from "../service/service";
import About from "../views/about";
import AdminDashboard from "../views/adminDashboard";
import CloseFranchise from "../views/closeFranchise";
import CloseStore from "../views/closeStore";
import CreateFranchise from "../views/createFranchise";
import CreateStore from "../views/createStore";
import Delivery from "../views/delivery";
import DinerDashboard from "../views/dinerDashboard";
import Docs from "../views/docs";
import FranchiseDashboard from "../views/franchiseDashboard";
import History from "../views/history";
import Home from "../views/home";
import Login from "../views/login";
import Logout from "../views/logout";
import Menu from "../views/menu";
import NotFound from "../views/notFound";
import Payment from "../views/payment";
import Register from "../views/register";
import Footer from "./footer";
import Header from "./header";
import "preline/preline";

declare global {
	interface Window {
		HSStaticMethods: { autoInit: () => void };
	}
}

export default function App() {
	const [user, setUser] = useState<User | null>(null);
	const location = useLocation();

	useEffect(() => {
		(async () => {
			const user = await pizzaService.getUser();
			setUser(user);
		})();
	}, []);

	// The pathname is a trigger (re-init preline, reset scroll on navigation),
	// not a value the body reads, so the extra dependency is intentional.
	// biome-ignore lint/correctness/useExhaustiveDependencies: route-change trigger
	useEffect(() => {
		window.HSStaticMethods.autoInit();
		window.scrollTo(0, 0);
	}, [location.pathname]);

	function loggedIn() {
		return !!user;
	}
	function loggedOut() {
		return !loggedIn();
	}
	function isAdmin() {
		return Role.isRole(user, Role.Admin);
	}
	function isNotAdmin() {
		return !isAdmin();
	}

	const navItems = [
		{ title: "Home", to: "/", component: <Home />, display: [] },
		{
			title: "Diner",
			to: "/diner-dashboard",
			component: <DinerDashboard user={user} setUser={setUser} />,
			display: [],
		},
		{ title: "Order", to: "/menu", component: <Menu />, display: ["nav"] },
		{
			title: "Franchise",
			to: "/franchise-dashboard",
			component: <FranchiseDashboard user={user} />,
			constraints: [isNotAdmin],
			display: ["nav", "footer"],
		},
		{ title: "About", to: "/about", component: <About />, display: ["footer"] },
		{
			title: "History",
			to: "/history",
			component: <History />,
			display: ["footer"],
		},
		{
			title: "Admin",
			to: "/admin-dashboard",
			component: <AdminDashboard user={user} />,
			constraints: [isAdmin],
			display: ["nav"],
		},
		{
			title: "Create franchise",
			to: "/:subPath?/create-franchise",
			component: <CreateFranchise />,
			display: [],
		},
		{
			title: "Close franchise",
			to: "/:subPath?/close-franchise",
			component: <CloseFranchise />,
			display: [],
		},
		{
			title: "Create store",
			to: "/:subPath?/create-store",
			component: <CreateStore />,
			display: [],
		},
		{
			title: "Close store",
			to: "/:subPath?/close-store",
			component: <CloseStore />,
			display: [],
		},
		{ title: "Payment", to: "/payment", component: <Payment />, display: [] },
		{
			title: "Delivery",
			to: "/delivery",
			component: <Delivery />,
			display: [],
		},
		{
			title: "Login",
			to: "/:subPath?/login",
			component: <Login setUser={setUser} />,
			constraints: [loggedOut],
			display: ["nav"],
		},
		{
			title: "Register",
			to: "/:subPath?/register",
			component: <Register setUser={setUser} />,
			constraints: [loggedOut],
			display: ["nav"],
		},
		{
			title: "Logout",
			to: "/:subPath?/logout",
			component: <Logout setUser={setUser} />,
			constraints: [loggedIn],
			display: ["nav"],
		},
		{ title: "Docs", to: "/docs/:docType?", component: <Docs />, display: [] },
		{ title: "Opps", to: "*", component: <NotFound />, display: [] },
	];

	return (
		<div className="bg-gray-800">
			<Header user={user} navItems={navItems} />
			<Breadcrumb location={location.pathname.replace("/", "")} />

			<main className="size-full">
				<Routes>
					{navItems.map((item) => (
						<Route key={item.title} path={item.to} element={item.component} />
					))}
				</Routes>
			</main>

			<Footer navItems={navItems} />
		</div>
	);
}
