import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestedJobsComponent } from './suggested-jobs.component';

describe('SuggestedJobsComponent', () => {
	let component: SuggestedJobsComponent;
	let fixture: ComponentFixture<SuggestedJobsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuggestedJobsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuggestedJobsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
