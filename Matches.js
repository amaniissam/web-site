"use client";

import Link from "next/link";
import styles from "./matches.module.css";
import { useEffect, useState } from "react";

export default function Matches() {
	const [selectedSeason, setSelectedSeason] = useState({name:"", id:null});
	const [selectedLeague, setSelectedLeague] = useState({name:"", id:null});

	const [leagues, setLeagues] = useState([]);
	const [leaguesLoading, setLeaguesLoading] = useState(true);
	const [leaguesError, setLeaguesError] = useState("");

	const [seasons, setSeasons] = useState([]);
	const [seasonsLoading, setSeasonsLoading] = useState(true);
	const [seasonsError, setSeasonsError] = useState("");

	const [table, setTable] = useState([]);
	const [tableLoading, setTableLoading] = useState(true); 
	const [tableError, setTableError] = useState("");

	useEffect(() => { 
		async function fetchLeagues() {
			try {
				const response = await fetch("https://www.lwfnaama.dz/wp-json/sportspress/v2/leagues");
				if(!response.ok) throw new Error("Couldnt fetch leagues");
				const data = await response.json();
				setLeagues(data);

				// Find a league ending with "الأكابر"
				const targetLeague = data.find(l => l.name.endsWith("الشرفية للأكابر"));

				if (targetLeague) {
					setSelectedLeague({ name: targetLeague.name, id: targetLeague.id });
				} else if (data.length > 0) {
					// fallback: pick the last league if none matches
					const lastLeague = data[data.length - 1];
					setSelectedLeague({ name: lastLeague.name, id: lastLeague.id });
				}
			} catch (err) {
				if (err instanceof Error){
					setLeaguesError(err.message);
				} else {
					setLeaguesError('an Unknown error occured while fetchin api');
				}
			} finally {
				setLeaguesLoading(false);
			}
		}
		fetchLeagues();
	}, []);


	useEffect(() => { 
		async function fetchSeasons() {
			try {
				const response = await fetch("https://www.lwfnaama.dz/wp-json/sportspress/v2/seasons");
				if(!response.ok) throw new Error("Couldnt fetch season");
				const data = await response.json();
				setSeasons(data);
				if (data.length > 0) {
          			const lastSeason = data[data.length - 1];
          			setSelectedSeason({name: lastSeason.name, id: lastSeason.id});

        		}
			} catch (err) {
				if (err instanceof Error){
					setSeasonsError(err.message);
				} else {
					setSeasonsError('an Unknown error occured while fetchin api');
				}
			} finally {
				setSeasonsLoading(false);
			}
		}
		fetchSeasons();
	}, []);

	useEffect(() => { 
		if (!selectedSeason.id || !selectedLeague.id) return;
		setTableLoading(true);
		setTableError("");
		setTable([]);

		async function fetchTable() {
			try {
				if (!selectedLeague || !selectedSeason) throw new Error("Couldnt fetch table");
				const response = await fetch(`https://www.lwfnaama.dz/wp-json/sportspress/v2/tables?seasons=${selectedSeason.id}&leagues=${selectedLeague.id}`);
				if(!response.ok) throw new Error("Couldnt fetch table");
				const data = await response.json();
				if (!data || data.length === 0) {
					// No table exists for this combination
					setTable([]);
					setTableError("لا يوجد جدول بهذه الخيارات");
					return;
				}
				const standing = Object.values(data[0].data).filter(row => row.pos !== "الترتيب")
				if (standing.length === 0) {
					setTable([]);
					setTableError("لا يوجد جدول بهذه الخيارات");
					return;
				}
				standing.sort((a, b) => parseInt(b.pts) - parseInt(a.pts));
				setTable(standing);
			} catch (err) {
				if (err instanceof Error){
					setTableError(err.message);
				} else {
					setTableError('an Unknown error occured while fetchin api');
				}
			} finally {
				setTableLoading(false);
			}
		}
		fetchTable();
	}, [selectedSeason, selectedLeague]);
	

    return (
		<div className={styles.matchesContainer}>
			<link href="https://fonts.googleapis.com/css2?family=Reem+Kufi&display=swap" rel="stylesheet"></link>
			<div className={styles.tableBox}>

				<div className={styles.tableBoxHeader}>

					<p>📊الترتيب</p>
					<select
					    className={styles.selectSeason}
						value={selectedSeason.id || ""}
						onChange={(e)=>{
							const se = seasons?.find(s=>s.id === parseInt(e.target.value));
							setSelectedSeason({name:se.name, id:se.id});
						}}
					>
						{seasonsLoading && (
							<option disabled>جار التحميل...</option>
						)}

						{seasonsError && (
							<option disabled>⚠️ {seasonsError}</option>
						)}

						{!seasonsLoading && !seasonsError && seasons.length > 0 && (
							seasons.map((s) => (
							<option key={s.id} value={s.id}>
								{s.name}
							</option>
							))
						)}
					</select>
					<select
						className={styles.selectSeason}
						value={selectedLeague.id || ""}
						onChange={(e)=>{
							const le = leagues?.find((l)=>l.id === parseInt(e.target.value));
							setSelectedLeague({name:le.name, id:le.id});
						}}
					>
						{leaguesLoading && (
							<option disabled>جار التحميل...</option>
						)}

						{leaguesError && (
							<option disabled>⚠️ {leaguesError}</option>
						)}

						{!leaguesLoading && !leaguesError && leagues && (
							leagues.map((league) => (
								<option key={league.id} value={league.id}>
									{league.name}
								</option>
							))
						)}
					</select>


				</div>


				<div className={styles.tableScroll}>
					<table className={styles.fancyTable}>
						<thead>
							<tr>
								<th>المركز</th>
								<th>الفريق</th>
								<th>لعب</th>
								<th>النقاط</th>
							</tr>
						</thead>
						<tbody>
							{tableLoading && (
								<tr>
								<td colSpan="10">جار التحميل...</td>
								</tr>
							)}
							{tableError && (
								<tr>
									<td colSpan="10">{tableError}</td>
								</tr>
							)}
							{!tableLoading && !tableError && table.length === 0 && (
								<tr>
									<td colSpan="10">No data found.</td>
								</tr>
							)}
							{!tableLoading && !tableError && table.map((team, i) => (
								<tr key={i}>
								<td>{team.pos}</td>
								<td>{team.name}</td>
								<td>{team.ep}</td>

								<td>{team.pts}</td>
								</tr>
							))}
							</tbody>

					</table>
				</div>

				<div className={styles.tableFooter}>
					<Link href="/another-page" className={styles.tableLink}>
						Go to Another Page →
					</Link>
				</div>
			</div>
		</div>
    );
}
