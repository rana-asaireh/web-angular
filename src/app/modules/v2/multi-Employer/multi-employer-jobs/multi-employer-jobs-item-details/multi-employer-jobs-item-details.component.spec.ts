import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerJobsItemDetailsComponent } from './multi-employer-jobs-item-details.component';

describe('MultiEmployerJobsItemDetailsComponent', () => {
	let component: MultiEmployerJobsItemDetailsComponent;
	let fixture: ComponentFixture<MultiEmployerJobsItemDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerJobsItemDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerJobsItemDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
