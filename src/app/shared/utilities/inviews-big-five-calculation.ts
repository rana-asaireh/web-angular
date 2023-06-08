import { INVIEWS_LEVEL } from '@shared/constants/stages';
import { BigFiveMapper, TargetProfile } from '@shared/models/inviews.model';

export function cultureFitLevel(value: number): string {
	return value <= 40 ? INVIEWS_LEVEL.LOW : INVIEWS_LEVEL.HIGH;
}

function randomLow(value: number, total: number): number {
	const result = value - _seeder(value) - _seeder(Math.floor(total / 5));
	return result < 10 ? 15 : result > 40 ? 35 : result;
}

function randomHigh(value: number, total: number): number {
	const result = value + _seeder(value) + _seeder(Math.floor(total / 5));
	return result <= 40 ? 77 : result > 90 ? 90 : result;
}

function _seeder(value: number): number {
	const lookup = {
		0: [1, 2],
		10: [1, 2],
		20: [2, 3],
		30: [3, 4],
		40: [4, 5],
		50: [4, 5],
		60: [3, 4],
		70: [4, 3],
		80: [2, 1],
		90: [0, 1],
		100: [1, 1],
	};
	const [evenResult, oddResult] = lookup[Math.floor(value / 10) * 10];
	return value % 2 === 0 ? evenResult : oddResult;
}

export function getLevels(
	agreeableness: number,
	conscientiousness: number,
	extroversion: number,
	neuroticism: number,
	openness: number,
	_levels: BigFiveMapper,
): TargetProfile {
	if (agreeableness < 1) {
		agreeableness = agreeableness * 100;
	}
	if (conscientiousness < 1) {
		conscientiousness = conscientiousness * 100;
	}
	if (extroversion < 1) {
		extroversion = extroversion * 100;
	}
	if (openness < 1) {
		openness = openness * 100;
	}
	if (neuroticism < 1) {
		neuroticism = neuroticism * 100;
	}
	/* eslint-disable */
	const {
		extroversion_low_min,
		extroversion_low_max,
		extroversion_Mid_min,
		extroversion_Mid_max,
		openness_low_min,
		openness_low_max,
		openness_Mid_min,
		openness_Mid_max,
		agreeableness_low_min,
		agreeableness_low_max,
		agreeableness_Mid_min,
		agreeableness_Mid_max,
		conscientiousness_low_min,
		conscientiousness_low_max,
		conscientiousness_Mid_min,
		conscientiousness_Mid_max,
		neuroticism_low_min,
		neuroticism_low_max,
		neuroticism_Mid_min,
		neuroticism_Mid_max,
	} = _levels;
	/* eslint-disable */
	return {
		extroversion: levelComparison(
			extroversion,
			extroversion_low_min,
			extroversion_low_max,
			extroversion_Mid_min,
			extroversion_Mid_max,
		),
		openness: levelComparison(openness, openness_low_min, openness_low_max, openness_Mid_min, openness_Mid_max),
		agreeableness: levelComparison(
			agreeableness,
			agreeableness_low_min,
			agreeableness_low_max,
			agreeableness_Mid_min,
			agreeableness_Mid_max,
		),
		conscientiousness: levelComparison(
			conscientiousness,
			conscientiousness_low_min,
			conscientiousness_low_max,
			conscientiousness_Mid_min,
			conscientiousness_Mid_max,
		),
		neuroticism: levelComparison(
			neuroticism,
			neuroticism_low_min,
			neuroticism_low_max,
			neuroticism_Mid_min,
			neuroticism_Mid_max,
		),
	};
}

export function calculateCultureFits(
	agreeableness: number,
	conscientiousness: number,
	neuroticism: number,
	extroversion: number,
	openness: number,
	levels: BigFiveMapper,
) {
	agreeableness = Number(agreeableness);
	conscientiousness = Number(conscientiousness);
	neuroticism = Number(neuroticism);
	extroversion = Number(extroversion);
	openness = Number(openness);
	if (agreeableness < 1) agreeableness = agreeableness * 100;
	if (conscientiousness < 1) conscientiousness = conscientiousness * 100;
	if (extroversion < 1) extroversion = extroversion * 100;
	if (openness < 1) openness = openness * 100;
	if (neuroticism < 1) neuroticism = neuroticism * 100;
	let _levels = getLevels(agreeableness, conscientiousness, extroversion, neuroticism, openness, levels);
	const calculate = () => {
		let sum = Object.values({
			agreeableness,
			conscientiousness,
			extroversion,
			openness,
		}).reduce((acc, curr) => acc + curr, 0);
		let obj: any = {
			..._levels,
			team_orientation:
				_levels.extroversion === INVIEWS_LEVEL.HIGH
					? randomHigh(extroversion, sum)
					: randomLow(extroversion, sum),
			stability:
				_levels.openness === INVIEWS_LEVEL.MID || _levels.openness === INVIEWS_LEVEL.LOW
					? randomHigh(openness, sum)
					: randomLow(openness, sum),
			supportiveness:
				_levels.agreeableness === INVIEWS_LEVEL.HIGH
					? randomHigh(agreeableness, sum)
					: randomLow(agreeableness, sum),
			innovation: _levels.openness === INVIEWS_LEVEL.HIGH ? randomHigh(openness, sum) : randomLow(openness, sum),
			competition:
				_levels.agreeableness === INVIEWS_LEVEL.MID || _levels.agreeableness === INVIEWS_LEVEL.LOW
					? randomHigh(agreeableness, sum)
					: randomLow(agreeableness, sum),
			attention_for_detail:
				_levels.conscientiousness === INVIEWS_LEVEL.HIGH
					? randomHigh(conscientiousness, sum)
					: randomLow(conscientiousness, sum),
			outcome_orientation:
				_levels.conscientiousness === INVIEWS_LEVEL.HIGH
					? randomHigh(conscientiousness, sum)
					: randomLow(conscientiousness, sum),
		};
		console.log(obj);
		return obj;
	};
	return calculate();
}

function levelComparison(value: number, lowMin: number, lowMax: number, midMin: number, midMax: number): string {
	if (Number(value) > Number(lowMin) && Number(value) <= Number(lowMax)) {
		return INVIEWS_LEVEL.LOW;
	} else if (Number(value) > Number(midMin) && Number(value) <= Number(midMax)) {
		return INVIEWS_LEVEL.MID;
	}
	return INVIEWS_LEVEL.HIGH;
}
