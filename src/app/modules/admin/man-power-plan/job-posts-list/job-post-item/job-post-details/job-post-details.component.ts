import { Component, Input, OnInit } from '@angular/core';
import { OrgStructureService } from '../../../../org-structure/service/org-structure.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-job-post-details',
	templateUrl: './job-post-details.component.html',
	styleUrls: ['./job-post-details.component.scss'],
})
export class JobPostDetailsComponent implements OnInit {
	@Input() jobPost!: JobPost;
	levels: { name: string; id: string; selectedUnits: any[] }[] = [];

	constructor(private orgStructureService: OrgStructureService, private toastService: ToastService) {}

	ngOnInit(): void {
		this.loadOrgStructLevels();
	}

	loadOrgStructLevels(): void {
		this.orgStructureService.getItem(this.jobPost.basic_details.org_structure._id).subscribe(
			(data: any) => {
				if (data.levels) {
					for (const level of data.levels) {
						this.levels.push({ name: level.name, id: level._id, selectedUnits: [] });
					}
					this.addSelectedUnits();
				}
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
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
			const level = this.getLevelById((unit.level as any)._id);
			level.selectedUnits.push({ name: unit.name, id: unit._id });
		}
	}

	formatUnits(level: any): string {
		if (level.selectedUnits.length === 0) {
			return '';
		}
		const arr = [];
		for (const unit of level.selectedUnits) {
			arr.push(unit.name);
		}
		return ':' + arr.join(', ');
	}
}
