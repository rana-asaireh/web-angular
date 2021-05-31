import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobsListComponent } from './shared-jobs-list.component';

describe('SharedJobsListComponent', () => {
	let component: SharedJobsListComponent;
	let fixture: ComponentFixture<SharedJobsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
