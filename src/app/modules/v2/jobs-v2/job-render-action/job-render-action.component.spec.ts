/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { JobRenderActionComponent } from './job-render-action.component';

describe('JobRenderActionComponent', () => {
	let component: JobRenderActionComponent;
	let fixture: ComponentFixture<JobRenderActionComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [JobRenderActionComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(JobRenderActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
