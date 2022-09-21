import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsRoutingsListComponent } from './jobs-routings-list.component';

describe('JobsRoutingsListComponent', () => {
	let component: JobsRoutingsListComponent;
	let fixture: ComponentFixture<JobsRoutingsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsRoutingsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsRoutingsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
