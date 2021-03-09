import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobsStatisticsComponent } from './my-jobs-statistics.component';

describe('MyJobsStatisticsComponent', () => {
	let component: MyJobsStatisticsComponent;
	let fixture: ComponentFixture<MyJobsStatisticsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobsStatisticsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobsStatisticsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
