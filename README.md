# Hyrdd

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 11.0.5.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Core Inputs

We have list of form input components that can be generated dynamically by schema, here the main core inputs: 
1. TextBox, default type is **text** and can accept any input type.
2. Textarea.
3. Radio.
4. Checkbox.
5. Dropdown, by default is single select, using **multiple** prop can be multi select.
6. Datepicker.
7. Button, with the following **props label, classes, disabled, loading, size, type**.

Schema example

```
const schema: InputBase<string>[] = [
      new TextBox({
        key: 'firstName',
        label: 'First name',
        value: '',
        validation : {
          required: true,
          min: 2,
          max: 50,
        },
      }),
      new Dropdown({
        key: 'multiple',
        label: 'Multiple',
        options: [
          {id: 1, key: 'solid', value: 'Solid'},
          {id: 2, key: 'great', value: 'Great'},
          {id: 3, key: 'good', value: 'Good'},
          {id: 4, key: 'unproven', value: 'Unproven'}
        ],
        config: {
          multiple: true
        }
      }),
    ];
```

We can generate the schema from any source  ** backend, json file ... **

The component class for the form can be like the following:

```
export class FormComponent implements OnInit {
  @Input() formInputs: InputBase<any>[];
  form: FormGroup | undefined;
  payLoad = '';

  constructor(private inputsGenerator: InputsGeneratorService) {}

  ngOnInit(): void {
    this.form = this.inputsGenerator.generateFormGroup(this.formInputs);
  }

  onSubmit = () => {
    export class FormComponent implements OnInit {
      @Input() formInputs: InputBase<any>[];
      form: FormGroup | undefined;
      payLoad = '';

      constructor(private inputsGenerator: InputsGeneratorService) {}

      ngOnInit(): void {
        this.form = this.inputsGenerator.generateFormGroup(this.formInputs);
      }

      onSubmit = () => {
        this.payLoad = JSON.stringify(this.form.getRawValue());
      }
    }
  }
}
```

In the template, we can pass the generated form groups using the passed schema 

```
 <form (ngSubmit)="onSubmit()" [formGroup]="form">
        <div *ngFor="let input of formInputs">
            <div class="mb-2">
                <app-core-inputs [input]="input" [form]="form"></app-core-inputs>
            </div>
        </div>
        <app-button label="Submit" type="submit"
                    [classes]="'btn-outline-primary'"
                    [disabled]="!form.valid" ></app-button>
    </form>
``` 

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
