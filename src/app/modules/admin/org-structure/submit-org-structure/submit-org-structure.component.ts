import { Component, OnInit } from '@angular/core';
import { OrgStructureService } from '../service/org-structure.service';
import { ActivatedRoute, Router } from '@angular/router';
import { OrgStructure } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
	selector: 'hyr-submit-org-structure',
	templateUrl: './submit-org-structure.component.html',
	styleUrls: ['./submit-org-structure.component.scss'],
})
export class SubmitOrgStructureComponent implements OnInit {
	isLoading = false;
	orgItemId: string | null = '';
	action = 'create';
	orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		final_approvers: [],
		_id: '',
		logo: { logo: '', translations: {} },
	};
	selectedLanguage = '';
	constructor(
		private orgStructureService: OrgStructureService,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
		private paginationService: PaginationService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
	) {
		this.orgItemId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		this.getDefaultLanguage();
		if (this.orgItemId) {
			this.action = 'update';
			this.getOrgStructureDetails();
		}
	}

	getDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.selectedLanguage = lang.abbreviation.toUpperCase();
		});
	}

	getOrgStructureDetails(): void {
		// get org structure item details
		this.orgStructureService.getItem(this.orgItemId).subscribe(
			(data: OrgStructure) => {
				this.orgItemDetails = data;
				this.isLoading = false;
			},
			() => {},
		);
	}

	submitOrgStructureForm(orgStructureFormData: any): void {
		this.isLoading = true;

		if (this.action === 'create') {
			this.orgStructureService.create(orgStructureFormData).subscribe(
				() => {
					this.toastService.show(
						this.translate.instant('settings.org_structure.new_org_structure_form_added_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.isLoading = false;
					this.router.navigate(['admin/org-structure']);
				},
				_ => {
					this.isLoading = false;
				},
			);
		} else {
			this.orgStructureService.update(orgStructureFormData, this.orgItemId).subscribe(
				data => {
					this.toastService.show(
						this.translate.instant('settings.org_structure.org_structure_form_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.isLoading = false;
					this.orgItemDetails = data;
					this.router.navigate(['admin/org-structure'], {
						queryParams: {
							...this.activatedRoute.snapshot.queryParams,
							page: this.paginationService.getSelectedPage(),
						},
					});
				},
				(errorResponse: HttpErrorResponse) => {
					errorResponse?.error?.errors?.some(
						(error: { param: string; msg: string }) => error?.param === 'levels',
					)
						? this.getOrgStructureDetails()
						: (this.isLoading = false);
				},
			);
		}
	}
}
