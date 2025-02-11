import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import {
	Category,
	Criterion,
	EvaluationMarkingCriterion,
	EvaluationSubmitModel,
	InterviewerInformation,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { yearMonthDay } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormService {
	isFreeQuestionsNamesValid(categories: Category[], form: FormGroup): boolean {
		let valid = true;
		const categoryValues = Object.entries(form.value)
			.filter(([key]) => categories.find(category => category._id === key))
			.map(([, value]) => value);
		categoryValues.forEach(categoryValue => {
			const displayNamesValues = Object.entries(categoryValue as any)
				.filter(([key, value]) => key.includes('display_name_') && value)
				.map(([, value]) => value);
			valid = valid && new Set(displayNamesValues).size === displayNamesValues.length;
		});
		return valid;
	}

	calculateCategoryScore(categoryInformation: Criterion[], weight: number): number {
		let categoryScore = 0;
		categoryInformation.forEach((criterion: Criterion) => {
			categoryScore += ((criterion.value ?? 0) * criterion.weight) / 100.0;
		});
		categoryScore = (categoryScore * weight) / 100.0;
		return categoryScore;
	}

	calculateTotalScore(
		reWeight: boolean,
		weightSum: number,
		scoreFullMark: number,
		evaluationInformation: { categoryId: string; score: number; allFreeQuestions: boolean; weight: number }[],
	): number {
		let totalScore = 0;
		evaluationInformation.forEach(evaluationInformationItem => {
			totalScore += reWeight
				? (evaluationInformationItem.score * 100.0) / weightSum
				: evaluationInformationItem.score;
		});
		// the calculated score is out of 100, convert it to out of 5
		totalScore = (totalScore / 100.0) * scoreFullMark;
		return totalScore;
	}

	formatSubmitEvaluationData(
		formValue: any,
		recommendationOptions: RecommendationOption[] | undefined,
		evaluationFormName: string,
		categories: Category[],
		markingCriteria: EvaluationMarkingCriterion[],
	): EvaluationSubmitModel {
		let recommendationValues: RecommendationOption[] = [];
		if (recommendationOptions?.length) {
			recommendationValues = recommendationOptions.map(option => {
				return {
					name: option.name,
					selected: false,
				};
			});
			const selectedOption = recommendationValues.find(
				option => option.name === formValue.recommendation_options,
			);
			if (selectedOption) {
				selectedOption.selected = true;
			}
		}
		const interviewerInformation: InterviewerInformation = {
			name:
				formValue.interviewer_information.name ||
				`${formValue.interviewer_information.first_name} ${formValue.interviewer_information.last_name}`,
			date: yearMonthDay(formValue.interviewer_information.date),
			role: formValue.interviewer_information.role,
		};

		return {
			evaluation_form: {
				name: evaluationFormName || '',
				comment: formValue.general_comments || '',
				categories:
					categories.map(category => {
						return {
							_id: category._id,
							name: category.name,
							weight: category.weight,
							comment: formValue[category._id][category._id + 'Comments'] || '',
							criteria: category.criteria.map(criterion => {
								return {
									_id: criterion._id,
									display_name:
										criterion.display_name ||
										formValue[category._id]['display_name_' + criterion._id],
									weight: criterion.weight,
									not_calculated: formValue[category._id][criterion._id + 'skip'] || false,
									optional: criterion.optional,
									value: formValue[category._id][criterion._id],
									type: criterion.type,
								};
							}),
							number_of_free_questions: category.number_of_free_questions,
						};
					}) || [],
				evaluation_marking_criteria: markingCriteria || [],
				recommendation_options: recommendationValues,
				interviewer_information: interviewerInformation,
			},
		};
	}
	scrollToRequiredField(): void {
		setTimeout(() => {
			const requiredField = document.querySelector('.invalid-feedback');
			if (requiredField) {
				requiredField.scrollIntoView({ block: 'center', behavior: 'smooth' });
			}
		});
	}
}
