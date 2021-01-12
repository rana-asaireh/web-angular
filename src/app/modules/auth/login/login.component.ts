import { Component, OnInit } from '@angular/core';
import { LoginService } from './login.service';
import { Observable } from 'rxjs';
import { InputBase } from '../../../shared/components/form-inputs/input-base';

@Component({
  selector: 'hyr-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  formInputs$: Observable<InputBase<any>[]>;

  constructor(private loginService: LoginService) {
    this.formInputs$ = loginService.getFormInputs();
  }

  ngOnInit(): void {
  }

  onSubmit = () => {

  }
}
