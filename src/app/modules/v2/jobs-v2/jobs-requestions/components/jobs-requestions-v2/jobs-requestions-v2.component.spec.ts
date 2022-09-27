import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsRequestionsV2Component } from './jobs-requestions-v2.component';

describe('JobsRequestionsV2Component', () => {
	let component: JobsRequestionsV2Component;
	let fixture: ComponentFixture<JobsRequestionsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsRequestionsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsRequestionsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
