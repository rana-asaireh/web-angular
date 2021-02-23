import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OrgStructure } from '@shared/models/org-structure';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { JobPostListService } from './job-post-list.service';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = 'budgeted_vacancies';
	posts: any[] = [];
	jopPostModalReference: NgbModalRef | null = null;
	filterSections: any[] = [];
	userOrgStructures: OrgStructure[] = [];
	form: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId: any;

	constructor(
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private orgStructureService: OrgStructureService,
		private inputsGeneratorService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jopPostModalReference) {
				this.openJobPostSubmit();
			}
		});

		this.loadUserOrgStructures();
	}

	loadPosts(): void {}

	openJobPostSubmit(): void {
		this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'xl' });
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'jop-post-popup': true },
			queryParamsHandling: 'merge',
		});
		// here we need to listen when full details clicked, so we close the old popup with xl size, and reopen it with full size and isFullDetails = true
		this.jopPostModalReference.componentInstance.fullDetailsOpened.subscribe((formData: any) => {
			// save already entered form data to show them in the FullDetails mode
			this.jopPostModalReference?.close();
			this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'w-full' });
			this.jopPostModalReference.componentInstance.isFullDetails = true;

			this.jopPostModalReference.shown.subscribe(() => {
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-full-details': true },
					queryParamsHandling: 'merge',
				});
				if (this.jopPostModalReference) {
					this.jopPostModalReference.componentInstance.formInitialValue = formData;
				}
			});
			this.jopPostModalReference.result.then(
				() => {
					this.loadPosts();
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
				() => {
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
			);
		});
		this.jopPostModalReference.result.then(
			() => {
				this.loadPosts();
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
				});
			},
			() => {
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
				});
			},
		);
	}

	filterFormSubmitted(event: any): void {
		console.log(event);
		// this.formData.name = event.query;
		// const dateFrom = event[this.translate.instant('settings.man_power_plan_search.date_published')].dateFrom;
	}

	loadUserOrgStructures(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(
			(data: OrgStructure[]) => {
				this.userOrgStructures = data;
				this.orgStructDropdown = new Dropdown({
					key: 'orgStructDropdown',
					label: '',
					options: data.map((value: any, index: any) => {
						return {
							id: index,
							key: value._id,
							value: value.name,
						};
					}),
				});
				this.form.addControl(
					'orgStructDropdown',
					this.inputsGeneratorService.generateFormControl(this.orgStructDropdown),
				);
			},
			(error: any) => {
				console.log(error);
			},
		);
	}

	orgStructureChange(event: any): void {
		this.resetSections();
		if (event.id === undefined) {
			this.selectedOrgStructId = '';
			return;
		}
		this.selectedOrgStructId = event.id;
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			const section = {
				type: 'accordion',
				key: level._id,
				title: level.name,
				children: [],
			};
			for (const unit of level.units) {
				(section.children as Array<any>).push({ name: unit.name, id: unit._id });
			}
			this.filterSections.push(section);
		}
	}

	resetSections(): void {
		this.filterSections = [];
		// add statuses and dates
		const dateSection = {
			type: 'accordion',
			key: 'datePublished',
			title: this.translate.instant('settings.man_power_plan_search.date_published'),
			isDateRange: true,
		};
		const statusSection = {
			type: 'accordion',
			key: 'status',
			title: this.translate.instant('settings.man_power_plan_search.status'),
			isStatus: true,
			children: [],
		};
		this.jobPostListService.getStatuses().subscribe((data: any) => {
			for (const status of data) {
				(statusSection.children as Array<any>).push({ name: status.name, id: status._id });
			}
			this.filterSections.push(dateSection);
			this.filterSections.push(statusSection);
		});
	}

	getSelectedOrgStructure(): any {
		let orgStruct;
		for (const orgStructure of this.userOrgStructures) {
			if (orgStructure._id === this.selectedOrgStructId) {
				orgStruct = orgStructure;
			}
		}
		return orgStruct;
	}
}
