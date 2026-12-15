import zipfile, pickle, numpy as np, collections
DT={'FloatStorage':np.float32,'DoubleStorage':np.float64,'LongStorage':np.int64,'IntStorage':np.int32,'BoolStorage':np.bool_,'HalfStorage':np.float16,'ByteStorage':np.uint8}
class Storage:
    def __init__(s,arr): s.arr=arr
def rebuild(storage, offset, size, stride, *a, **k):
    arr=storage.arr
    return np.lib.stride_tricks.as_strided(arr[offset:], shape=tuple(size), strides=tuple(x*arr.itemsize for x in stride)).copy()
def load(path):
    z=zipfile.ZipFile(path); names=z.namelist()
    pk=[n for n in names if n.endswith('data.pkl')][0]; root=pk[:-len('data.pkl')]
    class U(pickle.Unpickler):
        def find_class(self, mod, name):
            if name=='_rebuild_tensor_v2': return rebuild
            if name.endswith('Storage'): return name
            if name=='OrderedDict': return collections.OrderedDict
            return super().find_class(mod,name)
        def persistent_load(self, pid):
            _, st, key, loc, n = pid
            dt = DT[st if isinstance(st,str) else st.__name__]
            return Storage(np.frombuffer(z.read(root+'data/'+key), dtype=dt))
    return U(z.open(pk)).load()
if __name__=='__main__':
    import sys
    d=load(sys.argv[1]); print(type(d), getattr(d,'shape',None))
    if isinstance(d,dict):
        for k,v in d.items(): print(k, getattr(v,'shape',v))
