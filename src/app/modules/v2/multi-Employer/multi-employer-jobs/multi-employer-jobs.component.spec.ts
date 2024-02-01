import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerJobsComponent } from './multi-employer-jobs.component';

describe('MultiEmployerJobsComponent', () => {
	let component: MultiEmployerJobsComponent;
	let fixture: ComponentFixture<MultiEmployerJobsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerJobsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerJobsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
