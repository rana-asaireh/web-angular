import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { OrgStructureDocs } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { combineLatest } from 'rxjs';
import { SalaryScaleService } from '../../../offer-settings/salary-scale/service/salary-scale.service';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';

@Component({
	selector: 'hyr-job-post-submit',
	templateUrl: './job-post-submit.component.html',
	styleUrls: ['./job-post-submit.component.scss'],
})
export class JobPostSubmitComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleUnits: any = [];
	orgStructureList: OrgStructureDocs | null = null;
	adminList: any;
	constructor(
		private salaryScaleService: SalaryScaleService,
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		public activeModal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		combineLatest([
			this.salaryScaleService.getSalaryScaleLevels(),
			this.salaryScaleService.getSalaryScaleUnits(),
			this.orgStructureService.getAll({ limit: 1000 }),
			this.orgStructureUnitsService.getAdmins(1000),
		]).subscribe(([levels, units, orgStructureList, adminList]) => {
			this.salaryScaleLevels = levels;
			this.salaryScaleUnits = units;
			this.orgStructureList = orgStructureList;
			this.adminList = adminList;
		});
	}

	closeModal(): void {}
}
