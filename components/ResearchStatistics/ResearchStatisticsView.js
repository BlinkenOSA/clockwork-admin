import {Card, Radio} from "antd";
import React, {useState} from "react";
import { DatePicker } from 'antd';
import style from "./ResearchStatisticsView.module.scss";
import dynamic from "next/dynamic";

const { RangePicker } = DatePicker;

const ResearchersStatistics = dynamic(
	() => import('./parts/ResearchersStatistics'),
	{ ssr: false }
);

const ResearchersVisits = dynamic(
	() => import('./parts/ResearchersVisits'),
	{ ssr: false }
);

const ResearchersCountries = dynamic(
	() => import('./parts/ResearchersCountries'),
	{ ssr: false }
);

const ResearchersRequests = dynamic(
	() => import('./parts/ResearchersRequests'),
	{ ssr: false }
);

const PopularCollections = dynamic(
	() => import('./parts/PopularCollections'),
	{ ssr: false }
);

const ResearchStatisticsView = () => {
	const [view, setView] = useState('researchers');
	const [dateFilter, setDateFilter] = useState({start: null, end: null});
	const [affiliation, setAffiliation] = useState('all');

	const handleDateFilterChange = (date, dateString) => {
		setDateFilter({ start: dateString[0], end: dateString[1] });
	}

	const getTitle = () => {
		const getMainTitle = () => {
			switch (view) {
				case 'researchers':
					return 'Researchers'
				case 'countries':
					return 'Countries';
				case 'visits':
					return 'Visits';
				case 'requests':
					return 'Requests';
				case 'popularity':
					return 'Popular collections';
				default:
					break;
			}
		}

		return (
			<div className={style.TitleText}>
				<span className={style.MainTitleText}>{getMainTitle()}</span>
				<RangePicker onChange={handleDateFilterChange} />
				<Radio.Group
					name="researcher-affiliation"
					role="radiogroup"
					aria-label="Researcher affiliation"
					value={affiliation}
					buttonStyle="solid"
					onChange={(event) => setAffiliation(event.target.value)}
				>
					<Radio.Button value="all">All</Radio.Button>
					<Radio.Button value="ceu">CEU</Radio.Button>
					<Radio.Button value="non_ceu">Non-CEU</Radio.Button>
				</Radio.Group>
			</div>
		)
	};

	const getParams = () => {
		return {
			date_from: dateFilter.start,
			date_to: dateFilter.end,
			affiliation
		}
	}

	const getView = () => {
		switch (view) {
			case 'researchers':
				return <ResearchersStatistics params={getParams()} />;
			case 'countries':
				return <ResearchersCountries params={getParams()} />;
			case 'visits':
				return <ResearchersVisits params={getParams()} />;
			case 'requests':
				return <ResearchersRequests params={getParams()} />;
			case 'popularity':
				return <PopularCollections params={getParams()} />;
			default:
				break;
		}
	};

	const onChange = (e) => {
		setView(e.target.value);
	};

	const viewChange = () => (
		<Radio.Group defaultValue="researchers" buttonStyle="solid" size={'small'} onChange={onChange}>
			<Radio.Button value="researchers">Researchers</Radio.Button>
			<Radio.Button value="countries">Countries</Radio.Button>
			<Radio.Button value="visits">Visits</Radio.Button>
			<Radio.Button value="requests">Requests</Radio.Button>
			<Radio.Button value="popularity">Popular collections</Radio.Button>
		</Radio.Group>
	);

	return (
		<Card size="small" extra={viewChange()} title={getTitle()}>
			{getView()}
		</Card>
	)
}

export default ResearchStatisticsView;
