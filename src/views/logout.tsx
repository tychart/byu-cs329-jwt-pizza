import { useEffect } from "react";
import { useNavigate } from "react-router";
import type { User } from "../service/pizzaService";
import { pizzaService } from "../service/service";
import View from "./view";

interface Props {
	setUser: (user: User | null) => void;
}

export default function Logout(props: Props) {
	const navigate = useNavigate();

	useEffect(() => {
		pizzaService.logout();
		props.setUser(null);
		navigate("/");
	}, [navigate, props.setUser]);

	return (
		<View title="Logout">
			<div className="text-neutral-100">Logging out ...</div>
		</View>
	);
}
