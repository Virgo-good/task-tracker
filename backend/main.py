from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Task(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str | None = None
    is_done: bool = False


class TaskCreate(SQLModel):
    title: str
    description: str | None = None


class TaskUpdate(SQLModel):
    title: str | None = None
    description: str | None = None
    is_done: bool | None = None


sqlite_file_name = 'database.db'
sqlite_url = f'sqlite:///{sqlite_file_name}'

engine = create_engine(
    sqlite_url,
    connect_args={'check_same_thread': False}
)


def create_db_and_tables():
    SQLModel.metadata.create_all(engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/')
def root():
    return {'message': 'Task Tracker API is running'}


@app.get('/tasks')
def get_tasks():
    with Session(engine) as session:
        statement = select(Task)
        tasks = session.exec(statement).all()
        return tasks


@app.post('/tasks')
def create_task(task: TaskCreate):
    db_task = Task(
        title=task.title,
        description=task.description
    )

    with Session(engine) as session:
        session.add(db_task)
        session.commit()
        session.refresh(db_task)
        return db_task


@app.patch('/tasks/{task_id}')
def update_task(task_id: int, updated_task: TaskUpdate):
    with Session(engine) as session:
        task = session.get(Task, task_id)

        if task is None:
            raise HTTPException(status_code=404, detail='Task not found')

        task_data = updated_task.model_dump(exclude_unset=True)

        for key, value in task_data.items():
            setattr(task, key, value)

        session.add(task)
        session.commit()
        session.refresh(task)

        return task


@app.delete('/tasks/{task_id}')
def delete_task(task_id: int):
    with Session(engine) as session:
        task = session.get(Task, task_id)

        if task is None:
            raise HTTPException(status_code=404, detail='Task not found')

        session.delete(task)
        session.commit()

        return {'message': 'Task deleted'}