import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-job-post-details',
	templateUrl: './job-post-details.component.html',
	styleUrls: ['./job-post-details.component.scss'],
})
export class JobPostDetailsComponent implements OnInit, OnChanges {
	@Input() jobPost!: JobPost;
	@Input() userOrgStructures: OrgStructure[] = [];
	levels: { name: string; id: string; selectedUnits: any[]; unitsStr: string }[] = [];
	currentUserLanguage = '';
	status!: Status;

	constructor(public translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.getStatus();
		}
		if (
			(changes.userOrgStructures || this.userOrgStructures) &&
			changes.jobPost.currentValue.basic_details.org_structure
		) {
			this.levels = [];
			const jobPostOrgStructure = this.userOrgStructures.find(
				org => this.jobPost.basic_details.org_structure._id === org._id,
			);
			if (jobPostOrgStructure?.levels.length) {
				for (const level of jobPostOrgStructure.levels) {
					this.levels.push({ name: level.name, id: level._id, selectedUnits: [], unitsStr: '' });
				}
				this.addSelectedUnits();
			}
		} else {
			this.levels = [];
		}
	}
	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	getLevelById(id: string): any {
		for (const level of this.levels) {
			if (level.id === id) {
				return level;
			}
		}
	}

	addSelectedUnits(): void {
		for (const unit of this.jobPost.basic_details.org_structure_units) {
			if (unit.level) {
				const level = this.getLevelById((unit.level as any)._id);
				if (level) {
					level.selectedUnits.push({ name: unit.name, id: unit._id });
					this.formatUnits(level);
				}
			}
		}
	}

	formatUnits(level: any): void {
		if (level.selectedUnits.length === 0) {
			level.unitsStr = '';
			return;
		}
		const arr = [];
		for (const unit of level.selectedUnits) {
			arr.push(unit.name);
		}
		level.unitsStr = ':' + arr.join(', ');
	}
}
