import { NextRequest, NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

let cachedClient: MongoClient | null = null;

async function getMongoClient() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  if (cachedClient) {
    return cachedClient;
  }

  const client = new MongoClient(mongoUri);
  await client.connect();
  cachedClient = client;

  return client;
}

function getDatabase() {
  const dbName = process.env.MONGO_DB_NAME || 'taskmanager';
  return dbName;
}

function getCollection() {
  const collectionName = process.env.MONGO_COLLECTION_NAME || 'tasks';
  return collectionName;
}

export async function POST(request: NextRequest) {
  try {
    const { action, ...params } = await request.json();

    switch (action) {
      case 'connect':
        return await handleConnect();
      case 'create':
        return await handleCreate(params);
      case 'update':
        return await handleUpdate(params);
      default:
        return NextResponse.json(
          { success: false, error: `Unknown action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('MongoDB POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'read') {
      const filterStr = searchParams.get('filter');
      const limitStr = searchParams.get('limit');

      const filter = filterStr ? JSON.parse(filterStr) : {};
      const limit = limitStr ? parseInt(limitStr) : 100;

      return await handleRead(filter, limit);
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action for GET request' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('MongoDB GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const params = await request.json();
    return await handleUpdate(params);
  } catch (error: any) {
    console.error('MongoDB PUT error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: 'taskId is required' },
        { status: 400 }
      );
    }

    return await handleDelete(taskId);
  } catch (error: any) {
    console.error('MongoDB DELETE error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handleConnect() {
  try {
    const client = await getMongoClient();
    const dbName = getDatabase();

    // Test the connection
    await client.db(dbName).command({ ping: 1 });

    return NextResponse.json({
      success: true,
      message: 'Successfully connected to MongoDB',
      database: dbName
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

async function handleCreate(params: any) {
  try {
    const { title, description, dueDate, priority, priorityReasoning, tags } = params;

    if (!title) {
      return NextResponse.json(
        { success: false, error: 'title is required' },
        { status: 400 }
      );
    }

    const client = await getMongoClient();
    const db = client.db(getDatabase());
    const collection = db.collection(getCollection());

    const task = {
      title,
      description: description || '',
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority || 5,
      priorityReasoning: priorityReasoning || '',
      completed: false,
      tags: tags || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await collection.insertOne(task);

    return NextResponse.json({
      success: true,
      taskId: result.insertedId.toString(),
      task: { ...task, _id: result.insertedId }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

async function handleRead(filter: any = {}, limit: number = 100) {
  try {
    const client = await getMongoClient();
    const db = client.db(getDatabase());
    const collection = db.collection(getCollection());

    // Convert string _id to ObjectId if present in filter
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id);
    }

    const tasks = await collection
      .find(filter)
      .limit(limit)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      tasks,
      count: tasks.length
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

async function handleUpdate(params: any) {
  try {
    const { taskId, updates } = params;

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: 'taskId is required' },
        { status: 400 }
      );
    }

    if (!updates || Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: 'updates object is required' },
        { status: 400 }
      );
    }

    const client = await getMongoClient();
    const db = client.db(getDatabase());
    const collection = db.collection(getCollection());

    // Add updatedAt timestamp
    const updateDoc = {
      ...updates,
      updatedAt: new Date()
    };

    // Convert dueDate to Date if present
    if (updateDoc.dueDate && typeof updateDoc.dueDate === 'string') {
      updateDoc.dueDate = new Date(updateDoc.dueDate);
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(taskId) },
      { $set: updateDoc },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      task: result
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

async function handleDelete(taskId: string) {
  try {
    const client = await getMongoClient();
    const db = client.db(getDatabase());
    const collection = db.collection(getCollection());

    const result = await collection.deleteOne({ _id: new ObjectId(taskId) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
