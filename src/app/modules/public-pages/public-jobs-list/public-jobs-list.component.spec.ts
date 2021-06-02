import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublicJobsListComponent } from './public-jobs-list.component';

describe('PublicJobsListComponent', () => {
	let component: PublicJobsListComponent;
	let fixture: ComponentFixture<PublicJobsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublicJobsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublicJobsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
