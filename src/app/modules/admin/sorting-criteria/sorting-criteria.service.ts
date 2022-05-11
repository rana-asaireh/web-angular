import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class SortingCriteriaService {
	subPercentagesSum = 0;

	constructor(private http: HttpClient, private toastService: ToastService, private translate: TranslateService) {}

	getTotalPercentage(selectedCriterias: SortingCriteriaModel[]): number {
		this.subPercentagesSum = 0;
		selectedCriterias?.forEach((item: { percent: string | number }) => {
			this.subPercentagesSum += item.percent ? +item.percent : 0;
		});
		return this.subPercentagesSum;
	}

	validateScoringCriterias(selectedCriterias: SortingCriteriaModel[]): boolean {
		if (this.getTotalPercentage(selectedCriterias) !== 100) {
			this.toastService.show(
				this.translate.instant('settings.sorting_criteria.total_percentage_should_equal_100'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return false;
		} else if (!selectedCriterias.every((selectedCriteria: SortingCriteriaModel) => selectedCriteria.percent)) {
			this.toastService.show(
				this.translate.instant('settings.sorting_criteria.all_scoring_criterias_should_have_percent'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return false;
		}
		return true;
	}

	getAllScoringCriterias(): Observable<any> {
		return this.http.get<SortingCriteriaModel>(apiPaths.admin.scoring_criteria.getAllScoringCriterias);
	}

	getSelectedCriteriaListItems(): Observable<any> {
		return this.http.get<SortingCriteriaModel>(apiPaths.admin.scoring_criteria.getSelectedScoringCriterias);
	}

	submitCriteriaList(selectedCriterias: { name: string; percent: number }[]): Observable<SortingCriteriaModel[]> {
		return this.http
			.put<SortingCriteriaModel[]>(`${apiPaths.admin.scoring_criteria.updateScoringCriteria}`, selectedCriterias)
			.pipe(
				map((data: SortingCriteriaModel[]) => {
					return data;
				}),
			);
	}

	submitJobCriteriaList(params: {
		selectedCriterias: SortingCriteriaModel[];
		jobId: string;
	}): Observable<SortingCriteriaModel[]> {
		return this.http
			.put<SortingCriteriaModel[]>(
				`${apiPaths.admin.scoring_criteria.updateJobScoringCriteria.replace('{id}', params.jobId)}`,
				params.selectedCriterias,
			)
			.pipe(
				map((data: SortingCriteriaModel[]) => {
					return data;
				}),
			);
	}
}
