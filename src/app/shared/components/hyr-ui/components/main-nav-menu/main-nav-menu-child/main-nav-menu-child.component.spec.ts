import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MainNavMenuChildComponent } from './main-nav-menu-child.component';

describe('MainNavMenuChildComponent', () => {
	let component: MainNavMenuChildComponent;
	let fixture: ComponentFixture<MainNavMenuChildComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MainNavMenuChildComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MainNavMenuChildComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
