import { Component, OnInit } from '@angular/core';
import { Stage } from '@shared/models/stage';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	stagesList: Stage[] = [];
	applicantsList: any;
	jobId = '';
	formGroup: FormGroup = new FormGroup({});

	ngOnInit(): void {
		this.getStagesList();
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			this.getApplicantsList(this.jobId);
		});
	}

	getStagesList(): void {
		this.talentAcquisitionService.getStagesList().subscribe((data: Stage[]) => {
			this.stagesList = data;
		});
	}

	getApplicantsList(jobId: string): void {
		this.talentAcquisitionService.getApplicantsList(jobId).subscribe((data: any) => {
			this.applicantsList = data;
		});
	}
}
