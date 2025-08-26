import os
import sys
import glob
import datetime

"""
Environment Variables:

CB_BACKUP_PATH: path to folder where the backups should be stored
DATABASE_URL: prisma-style Connection string to DB
"""

NUM_BACKUPS = {
    'D': 6,
    'W': 4,
    'M': 5,
}

PG_DUMP_COMMAND_TEMPLATE = "PGPASSWORD={password} pg_dump -U {user} {database} -p {port} -h {host} > {filename}"
TAR_COMMAND_TEMPLATE = "tar -czf {archive_filename} -C {dump_dirname} {dump_filename}"
FILENAME_DATETIME_FORMAT = "%Y_%m_%d_%H_%M_%S"

def create_dump_postgres(dump_filename, credentials): 
    command = PG_DUMP_COMMAND_TEMPLATE.format(
        password=credentials['pw'],
        user=credentials['user'],
        database=credentials['name'],
        port=credentials['port'],
        host=credentials['host'],
        filename=dump_filename,
    )
    result = os.system(command)
    if result != 0:
        raise ValueError(f"pg_dump failed with code {result}, command = {command}")

def create_backup(path, filename, credentials):
    create_dump_postgres(os.path.join(path, f"{filename}.sql"), credentials)
    tar_command = TAR_COMMAND_TEMPLATE.format(
        archive_filename=os.path.join(path, f"{filename}.tar.gz"),
        dump_dirname=path,
        dump_filename=f"{filename}.sql"
    )
    result = os.system(tar_command)
    os.remove(os.path.join(path, f"{filename}.sql"))

def delete_oldest(path, glob_match):
    files = glob.glob(os.path.join(path, glob_match))
    files.sort()
    b_type = glob_match.split('_')[-2]
    num = NUM_BACKUPS[b_type]
    delete = files[:-num]
    for i in delete:
        os.remove(i)
        print(f"Removed {i}.tar.gz")

def validate_env(var):
    if var not in os.environ:
        raise KeyError(f"Please specify environment variable {var}")

validate_env('CB_BACKUP_PATH')
BACKUP_PATH = os.environ['CB_BACKUP_PATH']

validate_env("DATABASE_URL")
CONN = os.environ["DATABASE_URL"]

creds = {}

creds['user']   = CONN.replace('postgres://', '').split(':')[0]
creds['pw']     = CONN.replace('postgres://', '').split(':')[1].split('@')[0]
creds['host']   = CONN.replace('postgres://', '').split(':')[1].split('@')[1]
creds['port']   = CONN.replace('postgres://', '').split(':')[2].split('/')[0]
creds['name']   = CONN.replace('postgres://', '').split(':')[2].split('/')[1].split('?')[0]
creds['schema'] = CONN.replace('postgres://', '').split(':')[2].split('/')[1].split('=')[1]

PATH = os.path.join(BACKUP_PATH, DB)
os.makedirs(PATH, exist_ok = True)

now = datetime.datetime.now()
now_str = now.strftime(FILENAME_DATETIME_FORMAT)

# daily backup
filename = f"{DB}_D_{now_str}"
create_backup(PATH, filename, creds)
delete_oldest(PATH, f"{DB}_D_*")
print(f"Created Daily Backup {filename}.tar.gz")

# weekly backup
if now.weekday() == 0:
    filename = f"{DB}_W_{now_str}"
    create_backup(PATH, filename, creds)
    delete_oldest(PATH, f"{DB}_W_*")
    print(f"Created Weekly Backup {filename}.tar.gz")

# monthly backup
if now.day == 1:
    filename = f"{DB}_M_{now_str}"
    create_backup(PATH, filename, creds)
    delete_oldest(PATH, f"{DB}_M_*")
    print(f"Created Monthly Backup {filename}.tar.gz")

# semesterly backup. old backups are NOT deleted
if now.day == 1 and (now.month == 3 or now.month == 9):
    filename = f"{DB}_S_{now_str}"
    create_backup(PATH, filename, creds)
    print(f"Created Semesterly Backup {filename}.tar.gz")
